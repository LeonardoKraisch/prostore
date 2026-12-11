"use client";
import { useEffect, useState } from "react";
import { ReviewProps } from "@/types";
import Link from "next/link";
import ReviewForm from "./review-form";
import { getReviews } from "@/lib/actions/review.actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calendar, User } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import Rating from "@/components/shared/product/reviews";
import { useLocale, useT } from "@/lib/i18n/client";

const ReviewList = ({
  userId,
  productId,
  productSlug,
}: {
  userId: string;
  productId: string;
  productSlug: string;
}) => {
  const [reviews, setReviews] = useState<ReviewProps[]>([]);
  const t = useT();
  const locale = useLocale();
  const [beforeLink, afterLink] = t.product.signInToReview.split("{link}");

  useEffect(() => {
    const fetchReviews = async () => {
      const data = await getReviews({ productId });
      setReviews(data.data);
    };
    fetchReviews();
  }, [productId]);

  const handleReviewSubmited = async () => {
    const res = await getReviews({ productId });
    setReviews(res.data);
  };

  return (
    <div className="space-y-4">
      {reviews.length === 0 && <div>{t.product.noReviews}</div>}
      {userId ? (
        <ReviewForm
          userId={userId}
          productId={productId}
          onReviewSubmited={handleReviewSubmited}
        />
      ) : (
        <div>
          {beforeLink}
          <Link
            href={`/sign-in?callbackUrl=/product/${productSlug}`}
            className="text-blue-700 underline-offset-4 hover:underline"
          >
            {t.product.signInLink}
          </Link>
          {afterLink}
        </div>
      )}
      <div className="flex flex-col gap-3">
        {reviews.map((review) => (
          <Card key={review.id}>
            <CardHeader>
              <div className="flex-between">
                <CardTitle>{review.title}</CardTitle>
              </div>
              <CardDescription>{review.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-4 text-sm text-muted-foreground">
                <Rating value={review.rating} />
                <div className="flex items-center">
                  <User className="mr-1 h-3 w-3" />
                  {review.user ? review.user.name : t.common.deletedUser}
                </div>
                <div className="flex items-center">
                  <Calendar className="mr-1 h-3 w-3" />
                  {formatDateTime(review.createdAt, locale).dateTime}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ReviewList;
